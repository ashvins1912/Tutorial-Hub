import java.io.*;

public class Brute {
    static boolean solve(String s) {
        boolean changed = true;
        while (changed) {
            changed = false;
            for (String pair : new String[]{"()", "[]", "{}"}) {
                if (s.contains(pair)) {
                    s = s.replace(pair, "");
                    changed = true;
                }
            }
        }
        return s.isEmpty();
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringBuilder out = new StringBuilder();
        String line;
        while ((line = br.readLine()) != null) out.append(solve(line.split(";", -1)[0]) ? "true" : "false").append('\n');
        System.out.print(out);
    }
}
