import java.io.*;
import java.util.*;

public class Brute {
    static String encode(List<String> strs) {
        StringBuilder sb = new StringBuilder();
        for (String s : strs) sb.append(s.length()).append('#').append(s);
        return sb.toString();
    }

    static List<String> decode(String text) {
        List<String> out = new ArrayList<>();
        String rest = text;
        while (!rest.isEmpty()) {
            int hash = rest.indexOf('#');
            int length = Integer.parseInt(rest.substring(0, hash));
            rest = rest.substring(hash + 1);
            out.add(rest.substring(0, length));
            rest = rest.substring(length);
        }
        return out;
    }

    static String solve(String[] strs) {
        List<String> back = decode(encode(Arrays.asList(strs)));
        return String.join("|", back);
    }

    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        StringBuilder out = new StringBuilder();
        String line;
        while ((line = br.readLine()) != null) {
            String field = line.split(";", -1)[0];
            String[] strs = field.isEmpty() ? new String[0] : field.split("\\|", -1);
            out.append(solve(strs)).append('\n');
        }
        System.out.print(out);
    }
}
