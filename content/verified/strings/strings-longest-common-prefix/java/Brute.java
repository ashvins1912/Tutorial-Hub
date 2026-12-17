import java.io.*;

public class Brute {
    static String solve(String[] strs) {
        String first = strs[0];
        for (int length = first.length(); length >= 0; length--) {
            String candidate = first.substring(0, length);
            boolean all = true;
            for (String s : strs) if (!s.startsWith(candidate)) { all = false; break; }
            if (all) return candidate;
        }
        return "";
    }

    static String[] strs(String s) {
        return s.isEmpty() ? new String[0] : s.split("\\|", -1);
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringBuilder out = new StringBuilder();
        String line;
        while ((line = br.readLine()) != null) out.append(solve(strs(line.split(";", -1)[0]))).append('\n');
        System.out.print(out);
    }
}
