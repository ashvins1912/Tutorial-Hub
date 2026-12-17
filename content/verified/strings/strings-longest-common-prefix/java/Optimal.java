import java.io.*;

public class Optimal {
    static String solve(String[] strs) {
        String first = strs[0];
        for (int i = 0; i < first.length(); i++) {
            for (String s : strs) {
                if (i >= s.length() || s.charAt(i) != first.charAt(i)) return first.substring(0, i);
            }
        }
        return first;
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
